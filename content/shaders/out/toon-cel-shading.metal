#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 camRay_0(float2 uv_0, float fov_0)
{
    return normalize(float3(uv_0, fov_0));
}

float3 lookDir_0(float3 ro_0, float3 ta_0, float3 c_0)
{
    float3 f_0 = normalize(ta_0 - ro_0);
    float3 r_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * float3(c_0.x)  + cross(f_0, r_0) * float3(c_0.y)  + f_0 * float3(c_0.z) );
}

float2 rot_0(float2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float knotSdf_0(float3 p_1, float t_0)
{
    thread float3 _S3 = p_1;
    _S3.xz = rot_0(p_1.xz, t_0 * 0.40000000596046448f);
    _S3.xy = rot_0(_S3.xy, 0.5f);
    float2 q_0 = abs(rot_0(float2(length(_S3.xz) - 1.0f, _S3.y), atan2(_S3.z, _S3.x) * 1.5f)) - float2(0.18000000715255737f) ;
    return (length(max(q_0, float2(0.0f) )) + min(max(q_0.x, q_0.y), 0.0f) - 0.11999999731779099f) * 0.60000002384185791f;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_1 = float3(0.0f, 1.2999999523162842f, 3.2000000476837158f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.8999999761581421f));
    float3 bg_0 = mix(float3(0.98000001907348633f, 0.93000000715255737f, 0.81999999284744263f), float3(0.85000002384185791f, 0.77999997138977051f, 0.92000001668930054f), float3((uv_1.y * 0.5f + 0.5f)) );
    int i_0 = int(0);
    float d_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(100))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_0 = knotSdf_0(ro_1 + rd_0 * float3(d_0) , time_0);
        if(h_0 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_1 = d_0 + h_0;
        if(d_1 > 12.0f)
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + int(1);
        d_0 = d_1;
    }
    if(hit_0 < 0.5f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 p_2 = ro_1 + rd_0 * float3(d_0) ;
    float3 _S4 = float3(0.0020000000949949026f, 0.0f, 0.0f);
    float3 _S5 = float3(0.0f, 0.0020000000949949026f, 0.0f);
    float3 _S6 = float3(0.0f, 0.0f, 0.0020000000949949026f);
    float3 n_0 = normalize(float3(knotSdf_0(p_2 + _S4, time_0) - knotSdf_0(p_2 - _S4, time_0), knotSdf_0(p_2 + _S5, time_0) - knotSdf_0(p_2 - _S5, time_0), knotSdf_0(p_2 + _S6, time_0) - knotSdf_0(p_2 - _S6, time_0)));
    float3 l_0 = normalize(float3(-0.5f, 0.80000001192092896f, 0.60000002384185791f));
    float ndl_0 = dot(n_0, l_0) * 0.5f + 0.5f;
    float band_0;
    if(ndl_0 < 0.34999999403953552f)
    {
        band_0 = 0.34999999403953552f;
    }
    else
    {
        if(ndl_0 < 0.60000002384185791f)
        {
            d_0 = 0.64999997615814209f;
        }
        else
        {
            if(ndl_0 < 0.81999999284744263f)
            {
                d_0 = 0.87999999523162842f;
            }
            else
            {
                d_0 = 1.0f;
            }
        }
        band_0 = d_0;
    }
    float3 _S7 = - rd_0;
    float _S8 = dot(n_0, _S7);
    float3 col_0 = mix(mix(float3(0.94999998807907104f, 0.44999998807907104f, 0.20000000298023224f) * float3(band_0) , float3(1.0f, 0.97000002861022949f, 0.89999997615814209f), float3(step(0.5f, pow(saturate(dot(reflect(- l_0, n_0), _S7)), 40.0f))) ), float3(1.0f, 0.85000002384185791f, 0.60000002384185791f), float3((step(0.69999998807907104f, (1.0f - saturate(_S8)) * step(0.5f, ndl_0)) * 0.60000002384185791f)) );
    i_0 = int(0);
    float edge_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(4))
        {
        }
        else
        {
            break;
        }
        float a_1 = float(i_0) * 3.1415927410125732f * 0.5f;
        float edge_1 = edge_0 + knotSdf_0(p_2 + float3(cos(a_1), sin(a_1), 0.0f) * float3(0.012000000104308128f) , time_0);
        i_0 = i_0 + int(1);
        edge_0 = edge_1;
    }
    float ink_0 = smoothstep(0.0040000001899898052f, 0.012000000104308128f, edge_0 - 4.0f * knotSdf_0(p_2, time_0));
    return float4(mix(col_0, float3(0.079999998211860657f, 0.05000000074505806f, 0.10000000149011612f), float3((saturate(ink_0 * 3.0f) * step(0.34999999403953552f, _S8) * 0.0f + saturate(ink_0))) ), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S9 = pos_0.x;
    float _S10;
    if((u_1->flipY_0) > 0.5f)
    {
        _S10 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    pixelOutput_0 _S11 = { shade_0(float2(_S9, _S10), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S11;
}

