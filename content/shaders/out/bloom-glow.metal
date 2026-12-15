#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S1 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S1, _S1, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float hash21_0(float2 p_0)
{
    float _S2 = p_0.x;
    float3 q_0 = fract(float3(_S2, p_0.y, _S2) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float3 lamps_0(float2 p_1, float t_2)
{
    float _S3 = p_1.y;
    float3 _S4 = float3(0.0099999997764825821f, 0.012000000104308128f, 0.02500000037252903f) + float3(0.019999999552965164f, 0.0099999997764825821f, 0.029999999329447746f) * float3((_S3 + 1.0f)) ;
    int i_0 = int(0);
    float3 col_0 = _S4;
    for(;;)
    {
        if(i_0 < int(7))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float d_1 = length(p_1 - float2(-2.4000000953674316f + fi_0 * 0.80000001192092896f, 0.34999999403953552f * sin(fi_0 * 1.7000000476837158f + t_2 * 0.5f) - 0.10000000149011612f));
        float3 tint_0 = rainbow_0(fi_0 * 0.14000000059604645f + 0.019999999552965164f * t_2);
        float3 col_1 = col_0 + tint_0 * float3(0.0040000001899898052f)  / float3((d_1 * d_1 + 0.00060000002849847078f))  + tint_0 * float3(3.0f)  * float3(smoothstep(0.070000000298023224f, 0.05000000074505806f, d_1)) ;
        i_0 = i_0 + int(1);
        col_0 = col_1;
    }
    if(_S3 < -0.55000001192092896f)
    {
        col_0 = col_0 * float3(0.40000000596046448f) ;
    }
    return col_0 + float3(1.0f, 0.80000001192092896f, 0.40000000596046448f) * float3((step(0.81999999284744263f, hash21_0(floor(p_1 * float2(6.0f) ))) * step(_S3, -0.30000001192092896f) * step(-0.94999998807907104f, _S3)))  * float3(1.5f)  * float3(step(abs(fract(p_1.x * 6.0f) - 0.5f), 0.30000001192092896f))  * float3(step(abs(fract(_S3 * 6.0f) - 0.5f), 0.30000001192092896f)) ;
}

float3 tonemap_0(float3 c_1)
{
    float3 _S5 = max(c_1, float3(0.0f) );
    return _S5 / (float3(1.0f)  + _S5);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 p_2 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 base_0 = lamps_0(p_2, time_0);
    float3 _S6 = float3(0.0f, 0.0f, 0.0f);
    int r_0 = int(1);
    float3 bloom_0 = _S6;
    float wsum_0 = 0.0f;
    for(;;)
    {
        if(r_0 <= int(5))
        {
        }
        else
        {
            break;
        }
        float _S7 = float(r_0);
        float _S8 = 0.012000000104308128f * _S7 * _S7;
        int _S9 = int(6) + r_0 * int(4);
        int k_0 = int(0);
        for(;;)
        {
            if(k_0 < _S9)
            {
            }
            else
            {
                break;
            }
            float a_1 = 6.2831854820251465f * (float(k_0) + 0.5f * _S7) / float(_S9);
            float3 s_0 = lamps_0(p_2 + float2(cos(a_1), sin(a_1)) * float2(_S8) , time_0);
            float w_0 = exp(- _S7 * 0.44999998807907104f);
            float3 bloom_1 = bloom_0 + s_0 * float3(smoothstep(0.80000001192092896f, 1.6000000238418579f, dot(s_0, float3(0.2125999927520752f, 0.71520000696182251f, 0.072200000286102295f))))  * float3(w_0) ;
            float wsum_1 = wsum_0 + w_0;
            k_0 = k_0 + int(1);
            bloom_0 = bloom_1;
            wsum_0 = wsum_1;
        }
        r_0 = r_0 + int(1);
    }
    return float4(gammaOut_0(tonemap_0(base_0 + bloom_0 / float3(wsum_0)  * float3(2.2000000476837158f) )), 1.0f);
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

