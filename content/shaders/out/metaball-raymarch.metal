#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float smin_0(float a_0, float b_0, float k_0)
{
    float h_0 = saturate(0.5f + 0.5f * (b_0 - a_0) / k_0);
    return mix(b_0, a_0, h_0) - k_0 * h_0 * (1.0f - h_0);
}

float mapScene_0(float3 p_0, float t_0)
{
    return min(p_0.y + 1.0f, smin_0(smin_0(length(p_0 - float3(sin(t_0) * 0.89999997615814209f, 0.0f, cos(t_0 * 0.69999998807907104f) * 0.5f)) - 0.55000001192092896f, length(p_0 - float3(cos(t_0 * 1.2999999523162842f) * 0.80000001192092896f, sin(t_0 * 0.89999997615814209f) * 0.40000000596046448f, 0.30000001192092896f)) - 0.44999998807907104f, 0.5f), length(p_0 - float3(0.0f, cos(t_0 * 0.80000001192092896f) * 0.5f, sin(t_0 * 1.1000000238418579f) * 0.69999998807907104f)) - 0.5f, 0.5f));
}

float3 calcNormal_0(float3 p_1, float t_1)
{
    float3 _S1 = float3(0.0010000000474974513f, 0.0f, 0.0f);
    float3 _S2 = float3(0.0f, 0.0010000000474974513f, 0.0f);
    float3 _S3 = float3(0.0f, 0.0f, 0.0010000000474974513f);
    return normalize(float3(mapScene_0(p_1 + _S1, t_1) - mapScene_0(p_1 - _S1, t_1), mapScene_0(p_1 + _S2, t_1) - mapScene_0(p_1 - _S2, t_1), mapScene_0(p_1 + _S3, t_1) - mapScene_0(p_1 - _S3, t_1)));
}

float softShadow_0(float3 ro_0, float3 rd_0, float t_2)
{
    float res_0 = 1.0f;
    int i_0 = int(0);
    float h_1 = 0.019999999552965164f;
    for(;;)
    {
        if(i_0 < int(32))
        {
        }
        else
        {
            break;
        }
        float d_0 = mapScene_0(ro_0 + rd_0 * float3(h_1) , t_2);
        float _S4 = min(res_0, 8.0f * d_0 / h_1);
        float h_2 = h_1 + clamp(d_0, 0.019999999552965164f, 0.20000000298023224f);
        bool _S5;
        if(_S4 < 0.0010000000474974513f)
        {
            _S5 = true;
        }
        else
        {
            _S5 = h_2 > 6.0f;
        }
        if(_S5)
        {
            res_0 = _S4;
            break;
        }
        int _S6 = i_0 + int(1);
        res_0 = _S4;
        i_0 = _S6;
        h_1 = h_2;
    }
    return saturate(res_0);
}

float3 palette_0(float t_3, float3 a_1, float3 b_1, float3 c_0, float3 d_1)
{
    return a_1 + b_1 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_3)  + d_1));
}

float3 rainbow_0(float t_4)
{
    float3 _S7 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_4, _S7, _S7, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_1, float time_0)
{
    float hit_0;
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_1) / float2(res_1.y) ;
    float3 ro_1 = float3(0.0f, 0.40000000596046448f, 3.2000000476837158f);
    float3 rd_1 = normalize(float3(uv_0, -1.6000000238418579f));
    int i_1 = int(0);
    float t_5 = 0.0f;
    for(;;)
    {
        if(i_1 < int(90))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float d_2 = mapScene_0(ro_1 + rd_1 * float3(t_5) , time_0);
        if(d_2 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float t_6 = t_5 + d_2;
        if(t_6 > 12.0f)
        {
            hit_0 = 0.0f;
            t_5 = t_6;
            break;
        }
        i_1 = i_1 + int(1);
        t_5 = t_6;
    }
    float3 _S8 = float3(0.059999998658895493f, 0.070000000298023224f, 0.11999999731779099f);
    float3 _S9 = mix(_S8, float3(0.25f, 0.20000000298023224f, 0.34999999403953552f), float3((uv_0.y * 0.5f + 0.5f)) );
    float3 col_0;
    if(hit_0 > 0.5f)
    {
        float3 p_2 = ro_1 + rd_1 * float3(t_5) ;
        float3 n_0 = calcNormal_0(p_2, time_0);
        float3 l_0 = normalize(float3(0.60000002384185791f, 0.89999997615814209f, 0.40000000596046448f));
        float dif_0 = saturate(dot(n_0, l_0)) * softShadow_0(p_2 + n_0 * float3(0.0099999997764825821f) , l_0, time_0);
        if((p_2.y) < -0.99000000953674316f)
        {
            col_0 = float3(0.25f, 0.25f, 0.30000001192092896f);
        }
        else
        {
            col_0 = rainbow_0(0.60000002384185791f + 0.10000000149011612f * p_2.x + 0.05000000074505806f * time_0);
        }
        col_0 = mix(col_0 * float3((0.15000000596046448f + 0.85000002384185791f * dif_0))  + float3((pow(saturate(dot(reflect(rd_1, n_0), l_0)), 32.0f) * 0.60000002384185791f)) , _S8, float3((1.0f - exp(-0.019999999552965164f * t_5 * t_5))) );
    }
    else
    {
        col_0 = _S9;
    }
    return float4(gammaOut_0(col_0), 1.0f);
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
    float _S10 = pos_0.x;
    float _S11;
    if((u_1->flipY_0) > 0.5f)
    {
        _S11 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    pixelOutput_0 _S12 = { shade_0(float2(_S10, _S11), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S12;
}

