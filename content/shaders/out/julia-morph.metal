#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float esc_0;
    float _S1 = time_0 * 0.20000000298023224f;
    float2 _S2 = float2(0.78850001096725464f)  * float2(cos(_S1), sin(_S1));
    float2 z_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y)  * float2(1.2999999523162842f) ;
    int i_0 = int(0);
    float n_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(120))
        {
        }
        else
        {
            esc_0 = 0.0f;
            break;
        }
        float _S3 = z_0.x;
        float _S4 = z_0.y;
        float2 z_1 = float2(_S3 * _S3 - _S4 * _S4, 2.0f * _S3 * _S4) + _S2;
        if((dot(z_1, z_1)) > 64.0f)
        {
            z_0 = z_1;
            esc_0 = 1.0f;
            break;
        }
        float n_1 = n_0 + 1.0f;
        int _S5 = i_0 + int(1);
        z_0 = z_1;
        i_0 = _S5;
        n_0 = n_1;
    }
    float sn_0 = n_0 - log2(log2(dot(z_0, z_0)));
    float3 col_0;
    if(esc_0 > 0.5f)
    {
        float3 _S6 = float3(0.5f, 0.5f, 0.5f);
        col_0 = palette_0(sn_0 * 0.039999999105930328f + 0.5f, _S6, _S6, float3(1.0f, 1.0f, 0.5f), float3(0.80000001192092896f, 0.89999997615814209f, 0.30000001192092896f)) * float3(saturate(sn_0 * 0.10000000149011612f)) ;
    }
    else
    {
        col_0 = float3(0.019999999552965164f, 0.0f, 0.05000000074505806f);
    }
    return float4(col_0, 1.0f);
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
    float _S7 = pos_0.x;
    float _S8;
    if((u_1->flipY_0) > 0.5f)
    {
        _S8 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    pixelOutput_0 _S9 = { shade_0(float2(_S7, _S8), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S9;
}

